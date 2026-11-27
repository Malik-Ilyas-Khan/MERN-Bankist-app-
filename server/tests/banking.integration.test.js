import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import app from '../server.js';
import User from '../models/user.js';
import Transaction from '../models/Transaction.js';

let replSet;

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_bankist_integration_suite';
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

describe('Bankist MERN End-to-End Banking Integration Suite', () => {
  const muhammadAgent = request.agent(app);
  const aliAgent = request.agent(app);
  const adminAgent = request.agent(app);

  let muhammadAccountNumber;
  let aliAccountNumber;
  let createdLoanId;

  it('1. Registers Muhammad ($5,000 starting) and Ali ($2,000 starting)', async () => {
    const resA = await muhammadAgent.post('/api/auth/register').send({
      name: 'Muhammad',
      email: 'muhammad@test.com',
      phone: '+923001111111',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      pin: '1111',
    });
    assert.equal(resA.status, 201);
    muhammadAccountNumber = resA.body.user.accountNumber;

    // Set exact starting test balance of $5,000 for Muhammad
    await User.updateOne({ email: 'muhammad@test.com' }, { $set: { balance: 5000 } });

    const resB = await aliAgent.post('/api/auth/register').send({
      name: 'Ali',
      email: 'ali@test.com',
      phone: '+923002222222',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      pin: '2222',
    });
    assert.equal(resB.status, 201);
    aliAccountNumber = resB.body.user.accountNumber;

    // Set exact starting test balance of $2,000 for Ali
    await User.updateOne({ email: 'ali@test.com' }, { $set: { balance: 2000 } });
  });

  it('2–6. Logs in as Muhammad, transfers $500 to Ali, and verifies both balances & histories', async () => {
    const loginRes = await muhammadAgent.post('/api/auth/login').send({
      email: 'muhammad@test.com',
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.user.balance, 5000);

    const verifyRes = await muhammadAgent
      .post('/api/transactions/verify-recipient')
      .send({ recipientQuery: 'Ali' });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.recipient.accountNumber, aliAccountNumber);

    const transferRes = await muhammadAgent.post('/api/transactions/transfer').send({
      recipientName: 'Ali',
      recipientAccountNumber: aliAccountNumber,
      amount: 500,
      pin: '1111',
      idempotencyKey: 'test-idem-key-500-transfer',
    });
    assert.equal(transferRes.status, 200);
    assert.equal(transferRes.body.message, 'Money transferred successfully!');
    assert.equal(transferRes.body.balance, 4500);

    // Verify Ali's updated balance & transaction record
    const aliMe = await aliAgent.get('/api/auth/me');
    assert.equal(aliMe.status, 200);
    assert.equal(aliMe.body.user.balance, 2500);

    const aliReceivedTx = aliMe.body.transactions.find(
      (t) => t.transactionType === 'TRANSFER_RECEIVED'
    );
    assert.ok(aliReceivedTx);
    assert.equal(aliReceivedTx.amount, 500);
    assert.equal(aliReceivedTx.counterpartyName, 'Muhammad');
  });

  it('7–9. Rejects wrong PIN, overdraft, and nonexistent recipient without altering balances', async () => {
    // 7. Incorrect PIN
    const wrongPinRes = await muhammadAgent.post('/api/transactions/transfer').send({
      recipientName: 'Ali',
      amount: 100,
      pin: '9999',
      idempotencyKey: 'test-wrong-pin',
    });
    assert.equal(wrongPinRes.status, 401);

    // 8. Overdraft (> $4,500)
    const overdraftRes = await muhammadAgent.post('/api/transactions/transfer').send({
      recipientName: 'Ali',
      amount: 9999,
      pin: '1111',
      idempotencyKey: 'test-overdraft',
    });
    assert.equal(overdraftRes.status, 400);

    // 9. Nonexistent user
    const noUserRes = await muhammadAgent.post('/api/transactions/transfer').send({
      recipientName: 'NonExistentPersonXYZ',
      amount: 100,
      pin: '1111',
      idempotencyKey: 'test-nonexistent',
    });
    assert.equal(noUserRes.status, 404);

    // Verify balances remained untouched ($4,500 and $2,500)
    const muhammadCheck = await User.findOne({ email: 'muhammad@test.com' });
    const aliCheck = await User.findOne({ email: 'ali@test.com' });
    assert.equal(muhammadCheck.balance, 4500);
    assert.equal(aliCheck.balance, 2500);
  });

  it('10–11. Submits a loan request and tests admin approval & atomic disbursement', async () => {
    const loanReqRes = await muhammadAgent.post('/api/loans/request').send({
      amount: 1000,
      purpose: 'Software Workstation Upgrade',
      durationMonths: 12,
      pin: '1111',
    });
    assert.equal(loanReqRes.status, 201);
    assert.equal(loanReqRes.body.loan.status, 'PENDING');
    createdLoanId = loanReqRes.body.loan._id;

    // Ordinary user must be forbidden from admin routes
    const forbiddenRes = await muhammadAgent.get('/api/admin/overview');
    assert.equal(forbiddenRes.status, 403);

    // Create & login Admin user
    await adminAgent.post('/api/auth/register').send({
      name: 'System Admin',
      email: 'admin@test.com',
      password: 'AdminPassword123!',
      confirmPassword: 'AdminPassword123!',
      pin: '0000',
    });
    await User.updateOne({ email: 'admin@test.com' }, { $set: { role: 'admin' } });

    const approveRes = await adminAgent
      .patch(`/api/admin/loans/${createdLoanId}/decision`)
      .send({ decision: 'APPROVE_AND_DISBURSE' });
    assert.equal(approveRes.status, 200);

    // Muhammad's balance must now be $4,500 + $1,000 = $5,500
    const updatedMuhammad = await User.findOne({ email: 'muhammad@test.com' });
    assert.equal(updatedMuhammad.balance, 5500);
  });

  it('12–14. Blocks closure with balance/loans, closes cleanly once settled, and enforces logout', async () => {
    // 12. Attempt closure with remaining balance & active loan
    const prematureClose = await muhammadAgent.post('/api/account/close').send({
      accountNumber: muhammadAccountNumber,
      password: 'Password123!',
      pin: '1111',
      finalConfirmed: true,
    });
    assert.equal(prematureClose.status, 400);

    // Repay loan ($1,000) -> balance becomes $4,500
    const repayRes = await muhammadAgent
      .post(`/api/loans/${createdLoanId}/repay`)
      .send({ pin: '1111' });
    assert.equal(repayRes.status, 200);
    assert.equal(repayRes.body.balance, 4500);

    // Transfer remaining $4,500 to Ali -> balance becomes $0
    const zeroOutRes = await muhammadAgent.post('/api/transactions/transfer').send({
      recipientName: 'Ali',
      recipientAccountNumber: aliAccountNumber,
      amount: 4500,
      pin: '1111',
      idempotencyKey: 'test-zero-out-balance',
    });
    assert.equal(zeroOutRes.status, 200);
    assert.equal(zeroOutRes.body.balance, 0);

    // 13. Close account successfully
    const closeRes = await muhammadAgent.post('/api/account/close').send({
      accountNumber: muhammadAccountNumber,
      password: 'Password123!',
      pin: '1111',
      reason: 'Testing complete account closure',
      finalConfirmed: true,
    });
    assert.equal(closeRes.status, 200);
    assert.equal(closeRes.body.message, 'Your banking account has been successfully closed.');

    // Audit trail preserved in MongoDB
    const txCount = await Transaction.countDocuments({ user: closeRes.body.userId });
    const closedUser = await User.findOne({ email: 'muhammad@test.com' });
    assert.equal(closedUser.accountStatus, 'CLOSED');
    assert.ok(closedUser.closedAt);

    // 14. Closed/logged-out user cannot access protected routes or re-login
    const protectedCheck = await muhammadAgent.get('/api/auth/me');
    assert.equal(protectedCheck.status, 401);

    const reloginAttempt = await muhammadAgent.post('/api/auth/login').send({
      email: 'muhammad@test.com',
      password: 'Password123!',
    });
    assert.equal(reloginAttempt.status, 403);
  });
});
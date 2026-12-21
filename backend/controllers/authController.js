const userModel = require('../models/user');
const { hashPassword, verifyPassword } = require('../utils/passwords');
const { signToken } = require('../utils/tokens');
const { serializeUser } = require('../utils/serializers');
const { badRequest, conflict, unauthorized } = require('../utils/errors');
const { string, email, phone, password } = require('../utils/validate');

async function register(req, res) {
  const name = string(req.body.name, 'name', { min: 2, max: 80, required: true });
  const userEmail = email(req.body.email, { required: true });
  const userPassword = password(req.body.password, { required: true });
  const userPhone = phone(req.body.phone);

  const [emailTaken, phoneTaken] = await Promise.all([
    userModel.findByEmail(userEmail),
    userPhone ? userModel.findByPhone(userPhone) : Promise.resolve(null),
  ]);

  if (emailTaken) throw conflict('An account with that email already exists');
  if (phoneTaken) throw conflict('An account with that phone number already exists');

  const passwordHash = await hashPassword(userPassword);
  const user = await userModel.createUser({ name, email: userEmail, phone: userPhone, passwordHash });

  return res.status(201).json({
    success: true,
    message: 'Account created',
    user: serializeUser(user),
    token: signToken(user),
  });
}

async function login(req, res) {
  const identifier = string(req.body.identifier || req.body.email || req.body.phone, 'identifier', {
    required: true,
    max: 254,
  });
  const plain = password(req.body.password, { required: true });

  const user = await userModel.findByIdentifier(identifier);
  if (!user) throw unauthorized('Incorrect email/phone or password');

  const valid = await verifyPassword(plain, user.passwordHash);
  if (!valid) throw unauthorized('Incorrect email/phone or password');

  return res.status(200).json({
    success: true,
    message: 'Signed in',
    user: serializeUser(user),
    token: signToken(user),
  });
}

async function me(req, res) {
  return res.status(200).json({ success: true, user: serializeUser(req.user) });
}

async function logout(req, res) {
  // JWTs are stateless; the client discards the token. This endpoint exists so
  // the frontend has a consistent place to call on sign-out.
  return res.status(200).json({ success: true, message: 'Signed out' });
}

module.exports = { register, login, me, logout };

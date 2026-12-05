import { User } from '../models/User';

const MIN_PASSWORD_LENGTH = 8;

export async function bootstrapAdmin(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';

  if (!email || !password) {
    console.warn(
      'ADMIN_EMAIL and ADMIN_PASSWORD are not configured; administrator bootstrap skipped.'
    );
    return;
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  const existingAdmin = await User.findOne({ email }).select('+password');

  if (!existingAdmin) {
    await User.create({
      name: 'Administrator',
      email,
      password,
      role: 'admin',
    });
    console.log(`Administrator account created for ${email}.`);
  } else {
    const passwordMatches = await existingAdmin.comparePassword(password);

    if (existingAdmin.role !== 'admin' || !passwordMatches) {
      existingAdmin.role = 'admin';

      if (!passwordMatches) {
        existingAdmin.password = password;
      }

      await existingAdmin.save();
      console.log(`Administrator account for ${email} synchronized.`);
    }
  }

  const demoted = await User.updateMany(
    { role: 'admin', email: { $ne: email } },
    { $set: { role: 'user' } }
  );

  if (demoted.modifiedCount > 0) {
    console.log(`Demoted ${demoted.modifiedCount} other administrator account(s).`);
  }
}

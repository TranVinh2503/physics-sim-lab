/* Tạo tài khoản quản trị lần đầu (lấy từ biến môi trường) và một lớp chạy thử "THU" có 3 mã học sinh. */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 8) throw new Error('Cần đặt ADMIN_EMAIL và ADMIN_PASSWORD (≥ 8 kí tự) trong .env');
  const admin = await db.user.upsert({
    where: { email },
    create: { email, name: process.env.ADMIN_NAME || 'Quản trị viên', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
    update: {},
  });
  console.log('✔ Quản trị:', admin.email);
  const exists = await db.classroom.findFirst({ where: { name: 'THU', teacherId: admin.id } });
  if (!exists) {
    const c = await db.classroom.create({ data: { name: 'THU', grade: 10, teacherId: admin.id } });
    for (const code of ['THU-0001', 'THU-0002', 'THU-0003']) await db.student.create({ data: { code, classroomId: c.id } });
    console.log('✔ Lớp chạy thử THU với mã THU-0001, THU-0002, THU-0003');
  }
}
main().finally(() => db.$disconnect());

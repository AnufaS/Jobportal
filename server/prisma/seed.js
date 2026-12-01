import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clear old data
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.profile.deleteMany();

  // Hash passwords
  const recruiterPassword = await bcrypt.hash("recruiter123", 10);
  const applicantPassword = await bcrypt.hash("applicant123", 10);

  // Create recruiter
  const recruiter = await prisma.profile.create({
    data: {
      name: "John Recruiter",
      email: "recruiter@example.com",
      password: recruiterPassword,
      role: "RECRUITER",
    },
  });

  // Create applicant
  const applicant = await prisma.profile.create({
    data: {
      name: "Alice Applicant",
      email: "applicant@example.com",
      password: applicantPassword,
      role: "APPLICANT",
    },
  });

  // Create jobs
  const job1 = await prisma.job.create({
    data: {
      title: "Frontend Developer",
      company: "TechCorp",
      category: "Web Development",
      location: "Bangalore",
      level: "Intermediate",
      description: "Work with React, CSS, and APIs.",
      postedById: recruiter.id,
    },
  });

  const job2 = await prisma.job.create({
    data: {
      title: "Backend Developer",
      company: "CodeWorks",
      category: "Web Development",
      location: "Mumbai",
      level: "Beginner",
      description: "Node.js, Databases, APIs.",
      postedById: recruiter.id,
    },
  });

  // Create application
  await prisma.application.create({
    data: {
      jobId: job1.id,
      applicantId: applicant.id,
      status: "PENDING",
      resumeUrl: "https://via.placeholder.com/150",
      coverLetter: "I am excited to apply for this role.",
    },
  });

  console.log("✅ Seed completed");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

async function seed() {
  console.log('🌱 Seeding clean demo database for CareerLab...');

  const demoPasswordHash = await bcrypt.hash('DemoStudent2026!', 10);

  const cleanDb = {
    users: [
      {
        id: 'demo_student_01',
        name: 'Arjun Mehta',
        email: 'demo@careerlab.local',
        password: demoPasswordHash,
        userRole: 'Student',
        education: {
          degree: 'B.Tech',
          branch: 'Computer Science & Engineering',
          year: '2nd Year',
          college: 'Demo University of Technology'
        },
        createdAt: new Date().toISOString()
      }
    ],
    profiles: [
      {
        id: 'profile_demo_01',
        userId: 'demo_student_01',
        name: 'Arjun Mehta',
        year: '2nd Year',
        degree: 'B.Tech CS',
        interests: ['AI & Machine Learning', 'Problem Solving', 'Web Development'],
        selfReportedSkills: [
          { name: 'Python', level: 'Intermediate', confidence: 0.6 },
          { name: 'Basic Mathematics', level: 'Intermediate', confidence: 0.7 },
          { name: 'Problem Solving', level: 'Beginner', confidence: 0.5 }
        ],
        careerGoal: 'Not sure (Exploring options via Career Trials)',
        hoursPerWeek: 12,
        targetWeeks: 8,
        createdAt: new Date().toISOString()
      }
    ],
    trialAttempts: [],
    skillModels: [],
    fitMaps: [],
    analyses: [],
    roadmaps: [],
    progress: [],
    llmCache: []
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(cleanDb, null, 2));
  console.log('✅ Clean demo database successfully initialized at:', DB_FILE);
}

if (require.main === module) {
  seed();
}

module.exports = { seed };

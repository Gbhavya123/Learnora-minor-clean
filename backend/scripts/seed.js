import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Group from '../models/Group.js';
import Resource from '../models/Resource.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/learnora-connect';

async function run() {
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB for seeding');

    // Clean up minimal to avoid duplicates
    // NOTE: In production, don't drop collections. This is only for demo seeding.

    // Create users
    const usersData = [
        { name: 'Alice Student', email: 'alice@student.edu', role: 'student', picture: '' },
        { name: 'Bob Student', email: 'bob@student.edu', role: 'student', picture: '' },
        { name: 'Carol Admin', email: 'carol@college.edu', role: 'admin', picture: '' },
    ];

    const users = [];
    for (const u of usersData) {
        let user = await User.findOne({ email: u.email });
        if (!user) user = await User.create(u);
        users.push(user);
    }

    // Create groups
    const groupsData = [
        { name: 'Web Development Study Group', description: 'Learn frontend and backend web development', domain: 'Web Development', creator: users[2]._id },
        { name: 'Data Science Group', description: 'Discuss data analysis and machine learning', domain: 'Data Science', creator: users[2]._id },
    ];

    const groups = [];
    for (const g of groupsData) {
        let grp = await Group.findOne({ name: g.name });
        if (!grp) grp = await Group.create({ ...g, members: [users[0]._id, users[1]._id, g.creator] });
        groups.push(grp);
        // add group to users
        await User.updateMany({ _id: { $in: [users[0]._id, users[1]._id] } }, { $addToSet: { groups: grp._id } });
    }

    // Create resources (some YouTube links and docs) and attach to groups
    const resourcesData = [
        {
            title: 'React Crash Course - YouTube',
            description: 'Comprehensive React tutorial',
            url: 'https://www.youtube.com/watch?v=dGcsHMXbSOA',
            type: 'Video',
            domain: 'Web Development',
            tags: ['react', 'frontend'],
            groups: [groups[0]._id],
        },
        {
            title: 'Node.js Tutorial - YouTube',
            description: 'Build REST APIs with Node and Express',
            url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
            type: 'Video',
            domain: 'Web Development',
            tags: ['node', 'backend'],
            groups: [groups[0]._id],
        },
        {
            title: 'Python for Data Science - YouTube',
            description: 'Intro to Python and data analysis',
            url: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI',
            type: 'Video',
            domain: 'Data Science',
            tags: ['python', 'data'],
            groups: [groups[1]._id],
        },
        {
            title: 'MDN Web Docs - JavaScript Guide',
            description: 'Official MDN JavaScript documentation',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
            type: 'Documentation',
            domain: 'Web Development',
            tags: ['javascript', 'docs'],
            groups: [groups[0]._id],
        },
    ];

    for (const r of resourcesData) {
        let resource = await Resource.findOne({ url: r.url });
        if (!resource) {
            resource = await Resource.create({ ...r, createdBy: users[2]._id });
        }
    }

    console.log('Seeding completed');
    process.exit(0);
}

run().catch(err => {
    console.error('Seeding error:', err);
    process.exit(1);
});

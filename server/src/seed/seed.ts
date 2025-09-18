import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Article from '../models/Article';

dotenv.config();

async function seed() {
	const mongoUri = process.env.MONGO_URI || 'mongodb://mongo:27017/sigment_app';
	await mongoose.connect(mongoUri, { dbName: 'sigment_app' });

	const count = await Article.countDocuments();
	if (count === 0) {
		await Article.insertMany([
			{
				title: 'Welcome to Sigment CMS',
				content:
					'This is the first seed article. Rich text supported via HTML stored in content.',
				excerpt: 'Intro to the project',
				author: 'Admin',
				published: true,
				createdAt: new Date('2024-10-01T08:00:00Z'),
			},
			{
				title: 'Article Two',
				content: 'Longer content here ...',
				excerpt: 'Second article excerpt',
				author: 'Admin',
				published: true,
				createdAt: new Date('2024-11-02T08:00:00Z'),
			},
			{
				title: 'SEO & Performance',
				content: 'How to achieve Lighthouse >90',
				excerpt: 'Performance tips',
				author: 'Admin',
				published: true,
				createdAt: new Date('2025-01-10T08:00:00Z'),
			},
			{
				title: 'Using MongoDB & Mongoose',
				content: 'Data modeling tips',
				excerpt: 'Mongoose guide',
				author: 'Admin',
				published: false,
				createdAt: new Date('2025-02-15T08:00:00Z'),
			},
			{
				title: 'Admin Features',
				content: 'Admin panel controls and security',
				excerpt: 'Admin guide',
				author: 'Admin',
				published: true,
				createdAt: new Date('2025-03-05T08:00:00Z'),
			},
		]);
		console.log('Seed data inserted');
	} else {
		console.log(`Skipping seed. Articles already present: ${count}`);
	}

	await mongoose.disconnect();
}

seed()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error(err);
		process.exit(1);
	});


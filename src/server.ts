import { PrismaClient } from '@prisma/client';
import { createApp } from './app';

const prisma = new PrismaClient();
const app = createApp(prisma);

const port = process.env.PORT || 4000;
app.listen(Number(port), () => console.log(`Listening on ${port}`));

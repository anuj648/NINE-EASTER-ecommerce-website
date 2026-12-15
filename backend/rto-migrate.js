import {db} from './db.js';
import {readFileSync} from 'node:fs';
try{await db.query(readFileSync(new URL('./rto-migration.sql',import.meta.url),'utf8'));console.log('RTO migration complete; existing orders preserved.')}finally{await db.end()}

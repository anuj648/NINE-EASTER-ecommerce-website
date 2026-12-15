import pg from 'pg';
import {scryptSync,randomBytes,timingSafeEqual} from 'node:crypto';
export const db=new pg.Pool({connectionString:process.env.DATABASE_URL});
export function hash(password){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex');}
export function verify(password,stored){const [salt,key]=stored.split(':');return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(password,salt,64));}

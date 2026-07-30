import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { BCRYPT_ROUNDS, TOKEN_BYTES } from '../constants';

export const hashPassword = async (password: string): Promise<string> =>
  bcrypt.hash(password, BCRYPT_ROUNDS);

export const comparePassword = async (
  password: string,
  hash: string,
): Promise<boolean> => bcrypt.compare(password, hash);

export const hashToken = async (token: string): Promise<string> =>
  bcrypt.hash(token, BCRYPT_ROUNDS);

export const compareToken = async (
  token: string,
  hash: string,
): Promise<boolean> => bcrypt.compare(token, hash);

export const generateToken = (bytes = TOKEN_BYTES): string =>
  randomBytes(bytes).toString('hex');

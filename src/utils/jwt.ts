import jwt from 'jsonwebtoken';

export const generateAccessToken = (userId: string, role: string) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn: '15m' },
  );
};

export const generateRefreshToken = (userId: string) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET as string, {
    expiresIn: '7d',
  });
};

export const verifyJWT = (token: string) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET as string);
};

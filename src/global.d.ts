import { JwtPayload } from '../common/interfaces/jwt-payload.interface';

declare namespace Express {
  export interface Request {
    user?: JwtPayload;
  }
}

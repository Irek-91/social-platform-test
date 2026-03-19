import type { Request, Response } from 'express';
import type { GetMeUseCase } from '../../../application/use-cases/auth/get-me.use-case';
import type { LoginUseCase } from '../../../application/use-cases/auth/login.use-case';
import type { RegisterUseCase } from '../../../application/use-cases/auth/register.use-case';
import type { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { UnauthorizedError } from '../../../shared/errors/app-error';

export class AuthController {
  public constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly getMeUseCase: GetMeUseCase
  ) {}

  public register = async (req: Request, res: Response): Promise<void> => {
    const result = await this.registerUseCase.execute(
      req.body as { email: string; password: string }
    );
    res.status(201).json({ data: result });
  };

  public login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.loginUseCase.execute(req.body as { email: string; password: string });
    res.status(200).json({ data: result });
  };

  public me = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.auth) {
      throw new UnauthorizedError();
    }

    const result = await this.getMeUseCase.execute(authReq.auth.userId);
    res.status(200).json({ data: result });
  };
}

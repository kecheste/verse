import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class PoliciesGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    // Policy-based authorization will be implemented in later phases
    return true;
  }
}

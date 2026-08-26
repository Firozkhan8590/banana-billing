import { Injectable } from '@nestjs/common';
import { AuthLibrary } from '../library/auth.library';

@Injectable()
export class AuthService {
  constructor(private readonly authLibrary: AuthLibrary) {}

  login(username: string, password: string) {
    return this.authLibrary.validateAndLogin(username, password);
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AdminsModel } from '../model/admins.model';

// LIBRARY = BUSINESS LOGIC
// The actual rule: "credentials must match the single admin row, then
// issue a signed token." This is the only place that rule is written.
@Injectable()
export class AuthLibrary {
  constructor(
    private readonly adminsModel: AdminsModel,
    private readonly jwtService: JwtService,
  ) {}

  async validateAndLogin(username: string, password: string) {
    const admin = await this.adminsModel.findByUsername(username);
    if (!admin) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload = { sub: admin.id, username: admin.username };
    return { message:"login_successfull", accessToken: this.jwtService.sign(payload) };
  }
}

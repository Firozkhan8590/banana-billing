import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Admin } from './entities/admin.entity';
import { AuthController } from './controller/auth.controller';
import { AuthService } from './service/auth.service';
import { AuthLibrary } from './library/auth.library';
import { AdminsModel } from './model/admins.model';
import { JwtStrategy } from './jwt.strategy';
import { StringValue } from 'ms';

@Module({
  imports: [
    TypeOrmModule.forFeature([Admin]),
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {expiresIn: config.getOrThrow<StringValue>('JWT_EXPIRES_IN')},
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthLibrary, AdminsModel, JwtStrategy],
})
export class AuthModule {}

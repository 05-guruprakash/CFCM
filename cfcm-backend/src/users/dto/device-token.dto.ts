import { IsString, MinLength } from 'class-validator';

export class DeviceTokenDto {
  /** FCM / Expo push token from the mobile app */
  @IsString()
  @MinLength(10)
  deviceToken: string;
}

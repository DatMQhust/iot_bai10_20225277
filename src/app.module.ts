import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersController } from './users.controller';
import { DevicesController } from './device.controller';
import { SensorDataController } from './sensor-data.controller';
import { User, UserSchema } from './schemas/user.schema';
import { Device, DeviceSchema } from './schemas/device.schema';
import { SensorData, SensorDataSchema } from './schemas/sensor-data.schema';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/nest-iot-auth'),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: SensorData.name, schema: SensorDataSchema },
    ]),
    AuthModule,
  ],
  controllers: [
    AppController,
    UsersController,
    DevicesController,
    SensorDataController,
  ],
  providers: [AppService],
})
export class AppModule {}

import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SensorData } from './schemas/sensor-data.schema';
import { Device } from './schemas/device.schema';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Controller('sensor-data')
@UseGuards(JwtAuthGuard)
export class SensorDataController {
  constructor(
    @InjectModel(SensorData.name) private sensorDataModel: Model<SensorData>,
    @InjectModel(Device.name) private deviceModel: Model<Device>,
  ) {}

  @Get()
  async findAll(@Request() req, @Query('device_name') deviceName?: string, @Query('last_seconds') lastSeconds?: string) {
    let filter: any = {};

    if (deviceName) {
      const device = await this.deviceModel.findOne({ name: deviceName });
      if (device) {
         filter.device_id = device._id;
      } else {
         return [];
      }
    }

    if (lastSeconds) {
       const seconds = parseInt(lastSeconds);
       const cutoffTime = new Date(Date.now() - seconds * 1000);
       filter.received_at = { $gte: cutoffTime };
    }

    if (req.user.role === 'admin') {
       return this.sensorDataModel.find(filter).populate('device_id', 'name').exec();
    } else if (req.user.role === 'user') {
       if (filter.device_id) {
          const device = await this.deviceModel.findById(filter.device_id);
          if (!device || device.user_id.toString() !== req.user.userId) {
             throw new ForbiddenException('Bạn không sở hữu thiết bị này');
          }
       } else {
          const userDevices = await this.deviceModel.find({ user_id: req.user.userId });
          const userDeviceIds = userDevices.map(d => d._id);
          filter.device_id = { $in: userDeviceIds };
       }
       return this.sensorDataModel.find(filter).populate('device_id', 'name').exec();
    } else {
      throw new ForbiddenException();
    }
  }

  @Post()
  async create(@Request() req, @Body() createDto: any) {
    if (req.user.role !== 'device') {
      throw new ForbiddenException('Chỉ thiết bị mới có thể gửi dữ liệu cảm biến');
    }

    const newData = new this.sensorDataModel({
      ...createDto,
      device_id: req.user.userId,
    });
    return newData.save();
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    if (req.user.role === 'admin') {
      return this.sensorDataModel.findByIdAndDelete(id);
    }

    if (req.user.role === 'user') {
      const data = await this.sensorDataModel.findById(id);
      if (!data) throw new ForbiddenException('Không tìm thấy dữ liệu');

      const device = await this.deviceModel.findById(data.device_id);

      if (device && device.user_id.toString() === req.user.userId) {
        return this.sensorDataModel.findByIdAndDelete(id);
      } else {
        throw new ForbiddenException('Bạn không sở hữu thiết bị này');
      }
    }

    throw new ForbiddenException();
  }
}

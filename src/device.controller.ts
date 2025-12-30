import {
  Controller,
  Get,
  Post,
  Put,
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
import { Device } from './schemas/device.schema';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Controller('devices')
@UseGuards(JwtAuthGuard)
export class DevicesController {
  constructor(@InjectModel(Device.name) private deviceModel: Model<Device>) {}
  @Post()
  async create(@Request() req, @Body() createDeviceDto: any) {
    if (req.user.role !== 'admin' && req.user.role !== 'user') {
      throw new ForbiddenException('Chỉ Admin hoặc User mới có thể tạo thiết bị');
    }

    const newDevice = new this.deviceModel({
      ...createDeviceDto,
      user_id:
        req.user.role === 'admin' ? createDeviceDto.user_id : req.user.userId,
    });
    return newDevice.save();
  }

  @Get()
  async findAll(@Request() req, @Query('creator') creator?: string, @Query('is_online') isOnline?: string) {
    if (req.user.role === 'admin') {
       let filter: any = {};
       
       if (isOnline !== undefined) {
         filter.is_online = isOnline === 'true';
       }
       return this.deviceModel.find(filter).populate('user_id', 'username').exec();
    } else if (req.user.role === 'user') {
      let filter: any = { user_id: req.user.userId };
      if (isOnline !== undefined) {
         filter.is_online = isOnline === 'true';
      }
      return this.deviceModel.find(filter).exec();
    } else {
      throw new ForbiddenException();
    }
  }

  @Put(':id')
  async update(@Request() req, @Param('id') id: string, @Body() updateDeviceDto: any) {
    const device = await this.deviceModel.findById(id);
    if(!device) throw new NotFoundException('Không tìm thấy thiết bị');

    if (req.user.role !== 'admin' && device.user_id.toString() !== req.user.userId) {
      throw new ForbiddenException('Bạn không sở hữu thiết bị này');
    }

    const updated = await this.deviceModel.findByIdAndUpdate(id, updateDeviceDto, { new: true });
    return updated;
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    const device = await this.deviceModel.findById(id);
    if(!device) throw new NotFoundException('Không tìm thấy thiết bị');

    if (req.user.role !== 'admin' && device.user_id.toString() !== req.user.userId) {
      throw new ForbiddenException('Bạn không sở hữu thiết bị này');
    }

    return this.deviceModel.findByIdAndDelete(id);
  }
}

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from './schemas/user.schema';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  @Post()
  async create(@Request() req, @Body() createUserDto: any) {
    if (req.user.role !== 'admin') {
       throw new ForbiddenException('Chỉ Admin mới có thể tạo người dùng');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const newUser = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });
    const savedUser = await newUser.save();
    const { password, ...result } = savedUser.toObject();
    return result;
  }

  @Get()
  async findAll(@Request() req) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Chỉ Admin mới có thể xem tất cả người dùng');
    }
    return this.userModel.find({}, '-password').exec();
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    const user = await this.userModel.findById(id, '-password');
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    if (req.user.role !== 'admin' && req.user.userId !== id) {
      throw new ForbiddenException('Bạn chỉ có thể xem hồ sơ của chính mình');
    }
    return user;
  }

  @Put(':id')
  async update(@Request() req, @Param('id') id: string, @Body() updateUserDto: any) {
    if (req.user.role !== 'admin' && req.user.userId !== id) {
      throw new ForbiddenException('Bạn chỉ có thể cập nhật hồ sơ của chính mình');
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .select('-password');
      
    if (!updatedUser) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    return updatedUser;
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Chỉ Admin mới có thể xóa người dùng');
    }
    const deletedUser = await this.userModel.findByIdAndDelete(id);
    if (!deletedUser) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    return { message: 'Đã xóa người dùng thành công' };
  }
}

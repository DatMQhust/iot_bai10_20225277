import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from './user.schema';

@Schema()
export class Device extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  user_id: User;

  @Prop()
  name: string;

  @Prop({ required: true })
  device_key: string;

  @Prop({ default: false })
  is_online: boolean;

  @Prop({ default: Date.now })
  created_at: Date;
}
export const DeviceSchema = SchemaFactory.createForClass(Device);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Device } from './device.schema';

@Schema()
export class SensorData extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Device' })
  device_id: Device;

  @Prop()
  type: string;

  @Prop()
  value: number;

  @Prop({ default: Date.now })
  received_at: Date;
}
export const SensorDataSchema = SchemaFactory.createForClass(SensorData);

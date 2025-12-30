import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class User extends Document {
  @Prop({ required: true })
  username: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  email: string;

  @Prop({ default: 'user' })
  role: string;

  @Prop({ default: Date.now })
  created_at: Date;
}
export const UserSchema = SchemaFactory.createForClass(User);

import mongoose, { Schema, Document, Types } from 'mongoose';

export type NotificationType = 'reflection_submitted' | 'plan_generated' | 'plan_completed' | 'hr_form_opened';
export type HrFormType = 'scanner' | 'sick_leave';

export interface INotification extends Document {
  type: NotificationType;
  userId: Types.ObjectId;
  reportId?: Types.ObjectId;
  userName: string;
  reportFileName: string;
  isOnTime: boolean | null;
  isRead: boolean;
  formType?: HrFormType;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    type: {
      type: String,
      enum: ['reflection_submitted', 'plan_generated', 'plan_completed', 'hr_form_opened'],
      required: true,
    },
    userId:         { type: Schema.Types.ObjectId, ref: 'User',   required: true },
    reportId:       { type: Schema.Types.ObjectId, ref: 'Report', default: null },
    userName:       { type: String, required: true },
    reportFileName: { type: String, default: '' },
    isOnTime:       { type: Boolean, default: null },
    isRead:         { type: Boolean, default: false },
    formType:       { type: String, enum: ['scanner', 'sick_leave'], default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);

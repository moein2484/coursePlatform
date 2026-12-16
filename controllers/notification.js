import NotificationModel from "../models/notification.js";

const createNotification = async (req, res) => {
  const { admin, message } = req.body;
  const notification = await NotificationModel?.create({ admin, message });
  return res.status(201).json({ notification });
};
const getAllNotifications = async (req, res) => {
 
  const notifications = await NotificationModel?.find({  });
  return res.status(200).json({ notifications });
};
export {createNotification ,getAllNotifications}
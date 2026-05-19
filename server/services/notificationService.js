const Notification = require('../models/Notification');
const { NOTIFICATION_TYPES, XP_EVENTS } = require('../config/constants');
const User = require('../models/User');

const createNotification = async ({ recipient, sender, type, title, message, data = {} }) => {
  if (recipient.toString() === sender?.toString()) return null;
  const notification = await Notification.create({ recipient, sender, type, title, message, data });
  return notification;
};

const notifySwapRequest = async (swapRequest) => {
  const sender = await User.findById(swapRequest.from).select('name');
  return createNotification({
    recipient: swapRequest.to,
    sender: swapRequest.from,
    type: NOTIFICATION_TYPES.REQUEST,
    title: 'New Swap Request',
    message: `${sender.name} wants to swap ${swapRequest.offeredSkill} for ${swapRequest.requestedSkill}`,
    data: { requestId: swapRequest._id },
  });
};

const notifyRequestAccepted = async (swapRequest) => {
  const accepter = await User.findById(swapRequest.to).select('name');
  return createNotification({
    recipient: swapRequest.from,
    sender: swapRequest.to,
    type: NOTIFICATION_TYPES.REQUEST,
    title: 'Swap Request Accepted!',
    message: `${accepter.name} accepted your swap request! Start chatting to schedule a session.`,
    data: { requestId: swapRequest._id },
  });
};

const notifyNewMessage = async (message, conversationParticipants, senderId) => {
  const sender = await User.findById(senderId).select('name');
  const recipients = conversationParticipants.filter(id => id.toString() !== senderId.toString());
  return Promise.all(recipients.map(recipient =>
    createNotification({
      recipient,
      sender: senderId,
      type: NOTIFICATION_TYPES.MESSAGE,
      title: 'New Message',
      message: `${sender.name} sent you a message`,
      data: { conversationId: message.conversation },
    })
  ));
};

const notifyReview = async (review) => {
  const reviewer = await User.findById(review.reviewer).select('name');
  return createNotification({
    recipient: review.reviewee,
    sender: review.reviewer,
    type: NOTIFICATION_TYPES.REVIEW,
    title: 'New Review Received',
    message: `${reviewer.name} gave you a ${review.rating}-star review for ${review.skill}`,
    data: { reviewId: review._id },
  });
};

const awardBadge = async (userId, badge) => {
  const user = await User.findById(userId);
  if (!user || user.badges.includes(badge)) return;
  await User.findByIdAndUpdate(userId, { $push: { badges: badge } });
  return createNotification({
    recipient: userId,
    sender: userId,
    type: NOTIFICATION_TYPES.BADGE,
    title: 'Badge Unlocked! 🏆',
    message: `You earned the "${badge}" badge!`,
    data: { badge },
  });
};

const addXP = async (userId, event) => {
  const xp = XP_EVENTS[event] || 0;
  if (xp === 0) return;
  const user = await User.findByIdAndUpdate(userId, { $inc: { xp } }, { new: true });
  if (user.xp >= 1000 && !user.badges.includes('Fast Learner')) await awardBadge(userId, 'Fast Learner');
  if (user.totalSwaps >= 10 && !user.badges.includes('Top Mentor')) await awardBadge(userId, 'Top Mentor');
  return user;
};

module.exports = { createNotification, notifySwapRequest, notifyRequestAccepted, notifyNewMessage, notifyReview, awardBadge, addXP };

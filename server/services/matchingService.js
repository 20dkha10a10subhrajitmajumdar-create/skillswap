const User = require('../models/User');

/**
 * Smart matching algorithm:
 * - Finds users whose skillsOffered overlap with current user's skillsWanted
 * - AND whose skillsWanted overlap with current user's skillsOffered
 * - Ranks by: overlap score, distance, reputation, activity
 */
const findMatches = async (userId, options = {}) => {
  const { limit = 20, maxDistanceKm = 100, includeOnline = false } = options;

  const currentUser = await User.findById(userId);
  if (!currentUser) throw new Error('User not found');

  const offeredNames = currentUser.skillsOffered.map(s => s.name.toLowerCase());
  const wantedNames = currentUser.skillsWanted.map(s => s.name.toLowerCase());

  if (offeredNames.length === 0 && wantedNames.length === 0) {
    // Fallback: return recent active users
    return User.find({ _id: { $ne: userId }, isActive: true, isBanned: false })
      .sort('-lastActive -reputation')
      .limit(limit)
      .select('name username avatar skillsOffered skillsWanted reputation location xp totalSwaps badges');
  }

  // Build geo query if user has coordinates
  const geoQuery = currentUser.location?.coordinates?.length === 2 ? {
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: currentUser.location.coordinates },
        $maxDistance: maxDistanceKm * 1000,
      },
    },
  } : {};

  const candidates = await User.find({
    _id: { $ne: userId },
    isActive: true,
    isBanned: false,
    $or: [
      { 'skillsOffered.name': { $in: wantedNames.map(n => new RegExp(n, 'i')) } },
      { 'skillsWanted.name': { $in: offeredNames.map(n => new RegExp(n, 'i')) } },
    ],
    ...geoQuery,
  })
    .limit(limit * 3)
    .select('name username avatar skillsOffered skillsWanted reputation location xp totalSwaps badges lastActive');

  // Score each candidate
  const scored = candidates.map(candidate => {
    const theirOffered = candidate.skillsOffered.map(s => s.name.toLowerCase());
    const theirWanted = candidate.skillsWanted.map(s => s.name.toLowerCase());

    const theyTeachWhatIWant = wantedNames.filter(n =>
      theirOffered.some(t => t.includes(n) || n.includes(t))
    ).length;

    const iTeachWhatTheyWant = offeredNames.filter(n =>
      theirWanted.some(t => t.includes(n) || n.includes(t))
    ).length;

    const totalPossible = Math.max(1, wantedNames.length + offeredNames.length);
    const overlapScore = Math.round(((theyTeachWhatIWant + iTeachWhatTheyWant) / totalPossible) * 100);

    const reputationBoost = (candidate.reputation / 5) * 20;
    const activityBoost = candidate.totalSwaps > 10 ? 10 : candidate.totalSwaps;

    const matchPercent = Math.min(99, Math.round(overlapScore * 0.7 + reputationBoost * 0.2 + activityBoost * 0.1));

    return { ...candidate.toObject(), matchPercent };
  });

  return scored.sort((a, b) => b.matchPercent - a.matchPercent).slice(0, limit);
};

module.exports = { findMatches };

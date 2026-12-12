// View model for molecules/persona-card.
export default ({ persona, outcome }) => ({
  outcome,
  name: persona.name,
  role: persona.role,
  avatar: persona.avatar?.src,
  text: outcome ? persona.outcomeShort : persona.problemShort,
});

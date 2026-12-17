import fs from "node:fs";

const file = new URL("../jobs/data/posts.json", import.meta.url);
const posts = JSON.parse(fs.readFileSync(file, "utf8"));
const allowedTypes = new Set(["job", "admit-card", "result", "answer-key", "exam-update"]);
const allowedRegions = new Set(["central", "state"]);
const allowedStates = new Set([
  "andhra-pradesh","arunachal-pradesh","assam","bihar","chhattisgarh","goa","gujarat",
  "haryana","himachal-pradesh","jharkhand","karnataka","kerala","madhya-pradesh",
  "maharashtra","manipur","meghalaya","mizoram","nagaland","odisha","punjab",
  "rajasthan","sikkim","tamil-nadu","telangana","tripura","uttar-pradesh",
  "uttarakhand","west-bengal","andaman-and-nicobar-islands","chandigarh",
  "dadra-and-nagar-haveli-and-daman-and-diu","delhi","jammu-and-kashmir",
  "ladakh","lakshadweep","puducherry"
]);
const errors = [];
const ids = new Set();
if (!Array.isArray(posts)) throw new Error("posts.json must contain an array");
for (const [index, post] of posts.entries()) {
  const where = \`posts.json[\${index}]\`;
  if (!post || typeof post !== "object") { errors.push(where + ": invalid record"); continue; }
  if (!post.id || typeof post.id !== "string") errors.push(where + ": id is required");
  else if (ids.has(post.id)) errors.push(where + ": duplicate id " + post.id);
  else ids.add(post.id);
  if (!post.title || typeof post.title !== "string") errors.push(where + ": title is required");
  if (post.status !== "published") errors.push(where + ": only published posts may be stored in public posts.json");
  if (!allowedTypes.has(post.postType)) errors.push(where + ": invalid postType");
  if (!allowedRegions.has(post.region)) errors.push(where + ": region must be central or state");
  if (!Array.isArray(post.states)) errors.push(where + ": states must be an array (use [] when not state-specific)");
  else for (const state of post.states) if (!allowedStates.has(state)) errors.push(where + ": invalid state " + state);
  if (post.region === "state" && (!Array.isArray(post.states) || post.states.length === 0)) errors.push(where + ": state-region post needs at least one state");
  if (!post.updatedAt || !/^\d{4}-\d{2}-\d{2}$/.test(post.updatedAt)) errors.push(where + ": updatedAt must be YYYY-MM-DD");
  if (post.lastDate && !/^\d{4}-\d{2}-\d{2}$/.test(post.lastDate)) errors.push(where + ": lastDate must be YYYY-MM-DD or null");
  try { const url = new URL(post.officialUrl); if (!["http:","https:"].includes(url.protocol)) throw Error(); }
  catch { errors.push(where + ": officialUrl must be a valid http(s) URL"); }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(\`Validated \${posts.length} published posts; \${ids.size} unique IDs.\`);

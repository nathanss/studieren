/**
 * REAL-WORLD CODING CHALLENGE: API Event Processor & Analytics Cache
 */

// =====================================================================
// PART 1: Aggregating Data & Deduplication
// Task: Process raw event logs to calculate distinct user visits per route
//       and aggregate total response payload sizes.
// =====================================================================

function processEventLogs(events) {
  const seenEvents = new Set();
  const stats = new Map(); // Maps endpoint -> { totalPayloadBytes, uniqueUsers }

  for (const event of events) {
    const { event_id, user_id, endpoint, payload_bytes } = event;

    // Deduplicate incoming raw logs
    if (seenEvents.has(event_id)) {
      continue;
    }
    seenEvents.add(event_id);

    // Initialize stats entry if seen for the first time
    if (!stats.has(endpoint)) {
      stats.set(endpoint, {
        totalPayloadBytes: 0,
        uniqueUsers: new Set(),
      });
    }

    const endpointData = stats.get(endpoint);
    endpointData.totalPayloadBytes += payload_bytes;
    endpointData.uniqueUsers.add(user_id);
  }

  // Format final output
  const result = {};
  for (const [endpoint, data] of stats.entries()) {
    result[endpoint] = {
      totalPayloadBytes: data.totalPayloadBytes,
      uniqueUserCount: data.uniqueUsers.size,
    };
  }

  return result;
}


// =====================================================================
// PART 2: LRU Cache (Least Recently Used)
// Task: Build an LRU Cache to cache endpoint results.
// Key Operations: get(key), put(key, value) in O(1) time.
// =====================================================================

class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map(); // JS Map tracks insertion order natively
  }

  get(key) {
    if (!this.cache.has(key)) {
      return null;
    }

    // Refresh key recency: delete and re-set moves it to the back (most recent)
    const val = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    this.cache.set(key, value);

    // Evict least recently used (first item in Map iterator)
    if (this.cache.size > this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
  }
}


// =====================================================================
// PART 3: LFU Cache (Least Frequently Used)
// Task: Build an LFU Cache. When full, remove key with lowest frequency.
// Tie-breaker: If frequencies match, remove the Least Recently Used (LRU).
// =====================================================================

class LFUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.keyToVal = new Map();
    this.keyToFreq = new Map();
    this.freqToKeys = new Map(); // Maps frequency -> Map of keys (for O(1) LRU & order)
    this.minFreq = 0;
  }

  get(key) {
    if (!this.keyToVal.has(key)) {
      return null;
    }

    this._updateFreq(key);
    return this.keyToVal.get(key);
  }

  put(key, value) {
    if (this.capacity <= 0) {
      return;
    }

    if (this.keyToVal.has(key)) {
      this.keyToVal.set(key, value);
      this._updateFreq(key);
      return;
    }

    // Evict LFU item if at max capacity
    if (this.keyToVal.size >= this.capacity) {
      const lfuKeysMap = this.freqToKeys.get(this.minFreq);
      
      // The first key in the Map iterator is the oldest / LRU among lowest frequency items
      const evictKey = lfuKeysMap.keys().next().value;

      lfuKeysMap.delete(evictKey);
      this.keyToVal.delete(evictKey);
      this.keyToFreq.delete(evictKey);
    }

    // Insert new key with starting frequency of 1
    this.keyToVal.set(key, value);
    this.keyToFreq.set(key, 1);

    if (!this.freqToKeys.has(1)) {
      this.freqToKeys.set(1, new Map());
    }
    this.freqToKeys.get(1).set(key, true);

    this.minFreq = 1; // Reset min frequency to 1 for new insertion
  }

  _updateFreq(key) {
    const freq = this.keyToFreq.get(key);
    const lfuKeysMap = this.freqToKeys.get(freq);

    // Remove key from current frequency group
    lfuKeysMap.delete(key);

    if (lfuKeysMap.size === 0 && this.minFreq === freq) {
      this.minFreq += 1;
    }

    // Move key to next frequency group
    const newFreq = freq + 1;
    this.keyToFreq.set(key, newFreq);

    if (!this.freqToKeys.has(newFreq)) {
      this.freqToKeys.set(newFreq, new Map());
    }
    this.freqToKeys.get(newFreq).set(key, true);
  }
}


// =====================================================================
// VERIFICATION / TEST RUN
// =====================================================================

console.log("--- PART 1: Aggregation & Deduplication ---");
const logs = [
  { event_id: "e1", user_id: "u1", endpoint: "/api/v1/users", payload_bytes: 120 },
  { event_id: "e2", user_id: "u2", endpoint: "/api/v1/users", payload_bytes: 200 },
  { event_id: "e1", user_id: "u1", endpoint: "/api/v1/users", payload_bytes: 120 }, // Duplicate event
  { event_id: "e3", user_id: "u1", endpoint: "/api/v1/posts", payload_bytes: 500 },
];
console.log(processEventLogs(logs));

console.log("\n--- PART 2: LRU Cache ---");
const lru = new LRUCache(2);
lru.put("A", 100);
lru.put("B", 200);
console.log("Get A:", lru.get("A")); // Moves A to recent
lru.put("C", 300);                   // Evicts B
console.log("Get B (evicted):", lru.get("B"));
console.log("Get C:", lru.get("C"));

console.log("\n--- PART 3: LFU Cache ---");
const lfu = new LFUCache(2);
lfu.put("A", 10);
lfu.put("B", 20);
lfu.get("A");      // A freq = 2, B freq = 1
lfu.put("C", 30);  // Evicts B (lowest freq)
console.log("Get B (evicted):", lfu.get("B"));
console.log("Get A:", lfu.get("A"));
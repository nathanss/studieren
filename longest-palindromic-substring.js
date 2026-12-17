/**
 * @param {string} s
 * @return {string}
 */
var longestPalindrome = function(s) {
    let longestSubstring = '';
    // odd palindromes
    for (let i = 0; i < s.length; i++) {
        let longestSubstringThisPos = '';
        let left = i;
        let right = i;
        while (left >= 0 && right < s.length && s[left] === s[right]) {

            let substring = s.slice(left, right + 1);
            if (substring.length > longestSubstringThisPos.length) {
                longestSubstringThisPos = substring;
            }
            
            left--;
            right++;
        }
        if (longestSubstring.length < longestSubstringThisPos.length) {
            longestSubstring = longestSubstringThisPos;
        }
    }

    for (let i = 0; i < s.length; i++) {
        let longestSubstringThisPos = '';
        let left = i;
        let right = i + 1;
        while (left >= 0 && right < s.length  && s[left] === s[right]) {
            
            let substring = s.slice(left, right + 1);
            if (substring.length > longestSubstringThisPos.length) {
                longestSubstringThisPos = substring;
            }
            
            left--;
            right++;
        }
        if (longestSubstring.length < longestSubstringThisPos.length) {
            longestSubstring = longestSubstringThisPos;
        }
    }

    return longestSubstring;
};
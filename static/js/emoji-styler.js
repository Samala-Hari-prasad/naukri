/**
 * Emoji Styler - Replaces standard system emojis with high-quality Apple-style images
 */

(function () {
    // Apple emoji CDN (using a reliable proxy/datasource)
    const EMOJI_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/'; // Standard Twemoji fallback
    // For true Apple style, we often use specific CDNs, but Twemoji is most stable.
    // I'll use a refined regex and standard replacement logic.

    function replaceEmojis(node) {
        if (node.nodeType === 3) { // Text node
            const text = node.nodeValue;
            // Enhanced emoji regex covering common job portal emojis
            const emojiRegex = /(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g;

            if (emojiRegex.test(text)) {
                const fragment = document.createDocumentFragment();
                let lastIndex = 0;
                let match;

                emojiRegex.lastIndex = 0; // Reset
                while ((match = emojiRegex.exec(text)) !== null) {
                    // Add text before emoji
                    if (match.index > lastIndex) {
                        fragment.appendChild(document.createTextNode(text.substring(lastIndex, match.index)));
                    }

                    // Add emoji image
                    const emoji = match[0];
                    const hexCode = getEmojiHexCode(emoji);

                    const img = document.createElement('img');
                    img.src = `https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/${hexCode}.png`;
                    img.alt = emoji;
                    img.className = 'ios-emoji';
                    img.onerror = function () {
                        // Fallback to text if image fails
                        this.replaceWith(document.createTextNode(emoji));
                    };

                    fragment.appendChild(img);
                    lastIndex = emojiRegex.lastIndex;
                }

                // Add remaining text
                if (lastIndex < text.length) {
                    fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
                }

                node.replaceWith(fragment);
            }
        } else if (node.nodeType === 1 && node.childNodes &&
            !['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT'].includes(node.tagName)) {
            // Recurse through children
            const children = Array.from(node.childNodes);
            for (const child of children) {
                replaceEmojis(child);
            }
        }
    }

    function getEmojiHexCode(emoji) {
        if (emoji.length === 1) return emoji.charCodeAt(0).toString(16);

        const res = [];
        for (let i = 0; i < emoji.length; i++) {
            const charCode = emoji.charCodeAt(i);
            if (charCode >= 0xd800 && charCode <= 0xdbff) {
                const next = emoji.charCodeAt(i + 1);
                if (next >= 0xdc00 && next <= 0xdfff) {
                    res.push((((charCode - 0xd800) << 10) + (next - 0xdc00) + 0x10000).toString(16));
                    i++;
                    continue;
                }
            }
            res.push(charCode.toString(16));
        }
        return res.join('-');
    }

    // Run on DOM content loaded
    document.addEventListener('DOMContentLoaded', () => {
        replaceEmojis(document.body);

        // Also watch for dynamic changes (like AJAX loaded jobs)
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    replaceEmojis(node);
                });
            });
        });

        observer.observe(document.body, { childList: true, subtree: true });
    });
})();

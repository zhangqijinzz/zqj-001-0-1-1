import { generateId } from '../core/utils.js';

export class Thought {
    constructor(data = {}) {
        this.id = data.id || generateId();
        this.text = data.text || '';
        this.category = data.category || 'todo';
        this.tags = Array.isArray(data.tags) ? data.tags : [];
        this.createdAt = data.createdAt || new Date().toISOString();
        this.editHistory = data.editHistory || [{
            text: this.text,
            timestamp: this.createdAt,
            isOriginal: true
        }];
    }

    addTag(tagId) {
        if (!this.tags.includes(tagId)) {
            this.tags.push(tagId);
            return true;
        }
        return false;
    }

    removeTag(tagId) {
        const index = this.tags.indexOf(tagId);
        if (index !== -1) {
            this.tags.splice(index, 1);
            return true;
        }
        return false;
    }

    hasTag(tagId) {
        return this.tags.includes(tagId);
    }

    clearTags() {
        this.tags = [];
    }

    replaceTags(newTags) {
        this.tags = Array.isArray(newTags) ? newTags : [];
    }

    updateText(newText) {
        if (newText === this.text) return false;
        
        this.text = newText;
        this.editHistory.push({
            text: newText,
            timestamp: new Date().toISOString(),
            isOriginal: false
        });
        return true;
    }

    getEditHistory() {
        return [...this.editHistory];
    }

    hasHistory() {
        return this.editHistory.length > 1;
    }

    toJSON() {
        return {
            id: this.id,
            text: this.text,
            category: this.category,
            tags: this.tags,
            createdAt: this.createdAt,
            editHistory: this.editHistory
        };
    }

    static fromJSON(json) {
        return new Thought(json);
    }
}

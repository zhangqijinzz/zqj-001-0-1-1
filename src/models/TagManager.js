import { storage } from '../core/Storage.js';
import { eventBus } from '../core/EventBus.js';
import { generateId } from '../core/utils.js';

export class TagManager {
    constructor() {
        this.storageKey = 'tags';
        this.tags = [];
        this.load();
    }

    load() {
        const data = storage.get(this.storageKey, []);
        this.tags = data.map(tag => ({
            id: tag.id || generateId(),
            name: tag.name || '',
            color: tag.color || this.generateColor(),
            createdAt: tag.createdAt || new Date().toISOString()
        }));
        eventBus.emit('tags:loaded', this.tags);
        return this;
    }

    save() {
        storage.set(this.storageKey, this.tags);
        eventBus.emit('tags:saved', this.tags);
        return this;
    }

    generateColor() {
        const colors = [
            '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe',
            '#00f2fe', '#43e97b', '#38f9d7', '#fa709a', '#fee140',
            '#fa709a', '#fee140', '#30cfd0', '#330867', '#a8edea',
            '#fed6e3', '#ff9a9e', '#fecfef', '#fecfef', '#ffecd2'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    getAll() {
        return [...this.tags];
    }

    getById(id) {
        return this.tags.find(t => t.id === id);
    }

    getByName(name) {
        return this.tags.find(t => t.name.toLowerCase() === name.toLowerCase());
    }

    add(name) {
        name = name.trim();
        if (!name) return null;
        
        if (this.getByName(name)) {
            return null;
        }

        const tag = {
            id: generateId(),
            name,
            color: this.generateColor(),
            createdAt: new Date().toISOString()
        };
        
        this.tags.push(tag);
        this.save();
        eventBus.emit('tag:added', tag);
        return tag;
    }

    update(id, newName) {
        newName = newName.trim();
        if (!newName) return null;

        const tag = this.getById(id);
        if (!tag) return null;

        const existing = this.getByName(newName);
        if (existing && existing.id !== id) {
            return null;
        }

        const oldName = tag.name;
        tag.name = newName;
        this.save();
        eventBus.emit('tag:renamed', { tag, oldName, newName });
        return tag;
    }

    remove(id) {
        const index = this.tags.findIndex(t => t.id === id);
        if (index === -1) return null;

        const removed = this.tags.splice(index, 1)[0];
        this.save();
        eventBus.emit('tag:removed', removed);
        return removed;
    }

    rename(oldName, newName) {
        const tag = this.getByName(oldName);
        if (!tag) return null;
        return this.update(tag.id, newName);
    }

    count() {
        return this.tags.length;
    }

    hasTags() {
        return this.tags.length > 0;
    }
}

export const tagManager = new TagManager();
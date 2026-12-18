"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authResolverInstance = void 0;
class authResolver {
    constructor() { }
    resolve(parent, args) {
        return {
            name: args.name,
            age: args.age,
        };
    }
}
exports.authResolverInstance = new authResolver();

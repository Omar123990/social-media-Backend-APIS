"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostPrivacyEnum = exports.ReactionEnum = void 0;
var ReactionEnum;
(function (ReactionEnum) {
    ReactionEnum[ReactionEnum["LIKE"] = 0] = "LIKE";
    ReactionEnum[ReactionEnum["LOVE"] = 1] = "LOVE";
    ReactionEnum[ReactionEnum["WOW"] = 2] = "WOW";
    ReactionEnum[ReactionEnum["SAD"] = 3] = "SAD";
    ReactionEnum[ReactionEnum["HATE"] = 4] = "HATE";
})(ReactionEnum || (exports.ReactionEnum = ReactionEnum = {}));
var PostPrivacyEnum;
(function (PostPrivacyEnum) {
    PostPrivacyEnum[PostPrivacyEnum["ALL"] = 0] = "ALL";
    PostPrivacyEnum[PostPrivacyEnum["FRIENDS"] = 1] = "FRIENDS";
    PostPrivacyEnum[PostPrivacyEnum["ME"] = 2] = "ME";
})(PostPrivacyEnum || (exports.PostPrivacyEnum = PostPrivacyEnum = {}));

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const token_service_1 = require("../../common/service/token.service");
const success_response_1 = require("../../common/exceptions/success.response");
const fr_service_1 = require("./fr.service");
const router = (0, express_1.Router)();
router.post("/:receiverId", token_service_1.auth, async (req, res) => {
    const data = await fr_service_1.friendRequestService.sendFriendRequest(req.userId, req.params.receiverId);
    (0, success_response_1.successResponse)({ res, message: "Friend request sent successfully", data });
});
router.get("/get-requests", token_service_1.auth, async (req, res) => {
    const data = await fr_service_1.friendRequestService.getRequests(req.userId);
    (0, success_response_1.successResponse)({ res, message: "done", data });
});
router.put("/accept-request/:requestId", token_service_1.auth, async (req, res) => {
    let data = await fr_service_1.friendRequestService.acceptRequest(req.userId, req.params.requestId);
    (0, success_response_1.successResponse)({ res, message: "accepted", data });
});
router.put("/cancel-request/:requestId", token_service_1.auth, async (req, res) => {
    let data = await fr_service_1.friendRequestService.cancelRequest(req.userId, req.params.requestId);
    (0, success_response_1.successResponse)({ res, message: "canceled", data });
});
exports.default = router;

const os = require("os");
const path = require("path");

const isLambda =
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.LAMBDA_TASK_ROOT);

const uploadsDirectory = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : isLambda
        ? path.join(os.tmpdir(), "stocky-uploads")
        : path.join(__dirname, "../../uploads");

const avatarDirectory = path.join(uploadsDirectory, "avatars");

module.exports = { uploadsDirectory, avatarDirectory };

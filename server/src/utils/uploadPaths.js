const os = require("os");
const path = require("path");

const taskRoot = process.env.LAMBDA_TASK_ROOT || "/var/task";
const isInsideTaskRoot = (directory) => {
    const relativePath = path.relative(taskRoot, directory);
    return (
        relativePath === "" ||
        (relativePath !== ".." &&
            !relativePath.startsWith(`..${path.sep}`) &&
            !path.isAbsolute(relativePath))
    );
};

const isServerless =
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.LAMBDA_TASK_ROOT) ||
    isInsideTaskRoot(__dirname);

const configuredUploadsDirectory = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : null;
const configuredPathIsReadOnly =
    isServerless &&
    configuredUploadsDirectory &&
    isInsideTaskRoot(configuredUploadsDirectory);

const uploadsDirectory = configuredUploadsDirectory && !configuredPathIsReadOnly
    ? configuredUploadsDirectory
    : isServerless
        ? path.join(os.tmpdir(), "stocky-uploads")
        : path.join(__dirname, "../../uploads");

const avatarDirectory = path.join(uploadsDirectory, "avatars");

module.exports = { uploadsDirectory, avatarDirectory };

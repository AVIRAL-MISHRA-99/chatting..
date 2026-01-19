/* eslint-disable @typescript-eslint/no-explicit-any */
export const API_ENDPOINTS = {
    SIGN_UP : "/api/register-user",
    FIND_FRIEND: "/api/friends/find",
    ADD_FRIEND: "/api/friends/add",
    FETCH_MESSAGE: (userId: any, fid: any) => `${process.env.NEXT_PUBLIC_SOCKET_URL}/api/messages/${userId}/${fid}`,
    FRIEND_REQUEST: "/api/friends/requests",
    FRIEND_RESPOND: "/api/friends/respond",
    UPLOAD_FILE: `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
    GET_USER_DATA: (userId: any) => `${process.env.NEXT_PUBLIC_SOCKET_URL}/api/user/${userId}`,
    GET_FRIEND_LIST: (userId : any) => `${process.env.NEXT_PUBLIC_SOCKET_URL}/api/friends/${userId}`,
}
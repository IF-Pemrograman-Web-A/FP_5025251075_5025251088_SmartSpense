import http from "k6/http";
import { check, sleep, group } from "k6";

export const options = {
    stages: [
        { duration: "15s", target: 10 },
        { duration: "30s", target: 25 },
        { duration: "15s", target: 40 },
        { duration: "10s", target: 0 },
    ],
    thresholds: {
        http_req_duration: ["p(95)<500"], // 95% request selesai di bawah 500ms
        http_req_failed: ["rate<0.01"], // Error rate maks 1%
    },
};

const BASE_URL = __ENV.BASE_URL || "https://smartspense.vercel.app/";

export function setup() {
    const loginRes = http.post(
        `${BASE_URL}/login`,
        JSON.stringify({
            email: "demo@smartspense.test",
            password: "password123",
        }),
        {
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
        },
    );

    check(loginRes, { "Login setup berhasil (200)": (r) => r.status === 200 });

    const body = loginRes.json();
    return { token: body.token || body.access_token };
}

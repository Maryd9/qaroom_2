import http from "k6/http";
import { check } from 'k6';
import exec from "k6/execution";

// Задание: Написать сценарий в к6 где мы добавляем активность и списываем 10 раз с нее время
export const options = {
  scenarios: {
    simple_perf_scenario: {
      executor: "constant-arrival-rate",
      duration: "10s",
      rate: 1,
      timeUnit: "10s",
      preAllocatedVUs: 1,
    },
  },
  thresholds: {
    checks: [
      {
        threshold: "rate>0.99", // check should be pass more then 99%
        abortOnFail: true,
        delayAbortEval: "10s",
      },
    ],
    http_req_duration: [
      {
        threshold: "p(99) < 10", // below < 10ms
        abortOnFail: true,
        delayAbortEval: "10s",
      },
    ],
    http_req_failed: [
      {
        threshold: "rate<0.01", // http error less than 1%
        abortOnFail: true,
        delayAbortEval: "10s",
      },
    ],
  },
};

// Simulate user behavior
export default function () {
  const baseUrl = `${__ENV.BASE_URL}`;

  const body = {
    title: `${exec.scenario.name}`,
    content: `${exec.scenario.startTime}`,
    time: parseInt(`${exec.vu.iterationInInstance}`),
  };
  
  let add = http.post(`${baseUrl}/activities`, JSON.stringify(body));
  check(add, { "status was 200": (r) => r.status === 200 });
  if (add.status !== 200) {
    console.log(add);
  }
  const time_body = {
    time: parseInt(`${exec.vu.iterationInInstance}`),
    activity_id: parseInt(`${exec.vu.iterationInInstance}`) + 1,
    };

  console.log("ID таккоооооой  ",time_body.activity_id)

  for (let i = 0; i < 10; i++) {
    let add_time = http.post(`${baseUrl}/time_spent`, JSON.stringify(time_body));
      check(add_time, { "status was 200": (r) => r.status === 200 });
      if (add_time.status !== 200) {
        console.log(add_time);
      }
  }
}

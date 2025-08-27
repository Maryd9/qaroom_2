import http from "k6/http";
import { check } from 'k6';
import exec from "k6/execution";

// Задание: Продумать сценарий нагрузки для типичного пользователя системы (написать степами, если есть большое желание написать скрипт)
//1. Просмотр activity - 70% времени
//2. Создание новой activity - 10% времени
//3. Списание времени - 10% времени
//4. Обновление activity - 5% времени
//5. Списание времени - 5% времени

export const options = {
  scenarios: {
    simple_perf_scenario: {
      executor: "constant-arrival-rate",
      duration: "1m",
      rate: 20,
      timeUnit: "1m",
      preAllocatedVUs: 1,
    },
  },
  thresholds: {
    checks: [
      {
        threshold: "rate>0.94", // check should be pass more then 94%
        abortOnFail: false,
        delayAbortEval: "10s",
      },
    ],
    http_req_duration: [
      {
        threshold: "p(99) < 30", // below < 30ms
        abortOnFail: false,
        delayAbortEval: "10s",
      },
    ],
    http_req_failed: [
      {
        threshold: "rate<0.05", // http error less than 5%
        abortOnFail: false,
        delayAbortEval: "10s",
      },
    ],
  },
};

export default function () {
  const baseUrl = `${__ENV.BASE_URL}`;
    
  let rand = Math.random();

  if (rand < 0.7) {
    // 70% GET
    let get = http.get(`${baseUrl}/activities?limit=1&offset=0`);
      check(get, { "status was 200": (r) => r.status === 200 });
      if (get.status !== 200) {
        console.log(get);
      }
  } 

  else if (rand < 0.8) {
    // 10% POST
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
  }

  else if (rand < 0.9) {
    // 10% POST 
    const time_body = {
      time: parseInt(`${exec.vu.iterationInInstance}`),
      activity_id: parseInt(`${exec.vu.iterationInInstance}`) + 1,
    };
  
    let add_time = http.post(`${baseUrl}/time_spent`, JSON.stringify(time_body));
    check(add_time, { "status was 200": (r) => r.status === 200 });
    if (add_time.status !== 200) {
      console.log(add_time);
    }
  }
  
  else if (rand < 0.95) {
    // 5% UPDATE
    const id = parseInt(`${exec.vu.iterationInInstance}`) + 1;
      const update_body = {
        id: id,
        title: `updated`,
        content: `${exec.scenario.startTime}`,
        time: parseInt(`${exec.vu.iterationInInstance}`),
      };
    
      let update = http.put(`${baseUrl}/activities/${id}`,JSON.stringify(update_body));
      if (update.status !== 200) {
        console.log(update);
      }
      check(update, { "status was 200": (r) => r.status === 200 });
  } 
  
  else {
    // 5% DELETE
    let delete_activity = http.del(`${baseUrl}/activities/${parseInt(`${exec.vu.iterationInInstance}`) + 1}`);
      check(delete_activity, { "status was 200": (r) => r.status === 200 });
      if (delete_activity.status !== 200) {
        console.log(delete_activity);
      }
  }
}
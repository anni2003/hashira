function decodeShares(data) {
  let shares = [];
  for (let key in data) {
    if (key === "keys") continue;
    let x = parseInt(key);
    let base = parseInt(data[key]["base"]);
    let valueStr = data[key]["value"];
    let y = BigInt(parseInt(valueStr, base));
    shares.push([x, y]);
  }
  return [shares, data["keys"]["n"], data["keys"]["k"]];
}
function lag(shares, k) {
  let secret = 0n;
  for (let i = 0; i < k; i++) {
    let [xi, yi] = shares[i];
    let num = 1n;
    let den = 1n;
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let [xj, _] = shares[j];
        num *= BigInt(-xj);
        den *= BigInt(xi - xj);
      }
    }
    secret += yi * (num / den);
  }
  return secret;
}

function evaluateAt(shares, xEval, k) {
  let result = 0n;
  for (let i = 0; i < k; i++) {
    let [xi, yi] = shares[i];
    let num = 1n;
    let den = 1n;
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let [xj, _] = shares[j];
        num *= BigInt(xEval - xj);
        den *= BigInt(xi - xj);
      }
    }
    result += yi * (num / den);
  }
  return result;
}

function runSecretSharing(data) {
  const [shares, n, k] = decodeShares(data);
  const secret = lag(shares, k);

  let valid = [];
  let invalid = [];
  for (let [xi, yi] of shares) {
    let expected = evaluateAt(shares, xi, k);
    if (expected === yi) {
      valid.push([xi, yi.toString()]);
    } else {
      invalid.push([xi, yi.toString()]);
    }
  }

  console.log("Secret Key:", secret.toString());
  if (invalid.length > 0) {
    console.log("Wrong Secret Keys:", invalid);
  } else {
    console.log("No Wrong Secret Keys Found");
  }
}

const data = {
  "keys": { "n": 10, "k": 4 },
  "1": { "base": "6", "value": "13444211440455345511" },
  "2": { "base": "15", "value": "aed7015a346d635" },
  "3": { "base": "15", "value": "6aeeb69631c227c" },
  "4": { "base": "16", "value": "e1b5e05623d881f" },
  "5": { "base": "8", "value": "316034514573652620673" },
  "6": { "base": "3", "value": "2122212201122002221120200210011020220200" },
  "7": { "base": "3", "value": "20120221122211000100210021102001201112121" },
  "8": { "base": "6", "value": "20220554335330240002224253" },
  "9": { "base": "12", "value": "45153788322a1255483" },
  "10": { "base": "7", "value": "1101613130313526312514143" }
};

runSecretSharing(data);

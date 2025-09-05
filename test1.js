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
  "keys": { "n": 4, "k": 3 },
 "1": { "base": 10, "value": "4" },
      "2": { "base": 2,  "value": "111" },
      "3": { "base": 10, "value": "12" },
      "6": { "base": 4,  "value": "213" }
};

runSecretSharing(data);

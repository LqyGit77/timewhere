#!/bin/bash
# Generate a root CA and a trusted server certificate for the LAN IP
# Run this from the project root
set -e

cd "D:/Claude Code/.claude/allProject/timeWhere"
mkdir -p certs

# 1. Generate CA key and cert
openssl genrsa -out certs/ca.key 2048
MSYS2_ARG_CONV_EXCL="*" openssl req -x509 -new -nodes \
  -key certs/ca.key \
  -sha256 -days 3650 \
  -out certs/ca.crt \
  -subj "/C=CN/O=TimeWhere Local CA"

# 2. Generate server key
openssl genrsa -out certs/server.key 2048

# 3. Generate server CSR
MSYS2_ARG_CONV_EXCL="*" openssl req -new \
  -key certs/server.key \
  -out certs/server.csr \
  -subj "/C=CN/O=TimeWhere/CN=192.168.0.102"

# 4. Create config for proper SAN
cat > certs/server.ext << EOF
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage=digitalSignature,nonRepudiation,keyEncipherment,dataEncipherment
extendedKeyUsage=serverAuth
subjectAltName=@alt_names

[alt_names]
DNS.1=localhost
IP.1=192.168.0.102
IP.2=127.0.0.1
EOF

# 5. Sign server cert with CA
MSYS2_ARG_CONV_EXCL="*" openssl x509 -req \
  -in certs/server.csr \
  -CA certs/ca.crt \
  -CAkey certs/ca.key \
  -CAcreateserial \
  -out certs/server.crt \
  -days 365 \
  -sha256 \
  -extfile certs/server.ext

# 6. Clean up
rm certs/server.csr certs/server.ext certs/ca.srl

echo ""
echo "=== Generated ==="
echo "CA cert:       certs/ca.crt  (install this on your phone)"
echo "Server cert:   certs/server.crt"
echo "Server key:    certs/server.key"
echo ""
echo "Install the CA on your phone via Settings > Security > Install from storage"

# rabbitMQ_bench

### 1. Apply Rabbitmq Resource
kubectl apply -f rabbitMQ.yaml

### 2. Deploy the mqtt backend auth
docker build -t registry.cn-shanghai.aliyuncs.com/willland_test/api:v1.0.2 --build-arg serviceName=api  --build-arg willlandEnv=test .

kubectl apply -f my-api.yaml(backend/apps/api)

### 3. Deploy the mqtt consumer
docker build -t registry.cn-shanghai.aliyuncs.com/willland_test/mqtt-consumer:v1.0.2 --build-arg serviceName=mqtt-consumer  --build-arg willlandEnv=test .

kubectl apply -f mqtt-consumer.yaml(backend/apps/mqtt-demo)

### 4. Deploy the load testing tool 
rabbitMQ-mqtt/background-connections/deploy.sh, currently the default command is conn, can change to pub/sub if necessary

for windows:
kubectl apply -f rabbitMQ-mqtt/background-connections/mqtt-conn.yaml(replace $podindex with a number)

Enable the EIP if test public network, like

template:

metadata:

    annotations:

        k8s.aliyun.com/eci-with-eip: "true"   #自动创建并绑定EIP。

        k8s.aliyun.com/eip-bandwidth: "10"   #设置EIP带宽。
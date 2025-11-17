#!/usr/bin/env bash

set -euo pipefail

deploy_rabbit_and_clients(){
    NUM_PODS=10
    for podindex in $(seq "$NUM_PODS"); do
        sed "s/{{podindex}}/$podindex/" mqtt-conn.yml | kubectl apply -f -
    done
}

deploy_rabbit_and_clients

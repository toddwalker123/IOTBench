.PHONY: deploy

default: all

all: deploy

deploy:
	kubectl apply -f rabbimq.yaml
	kubectl apply -f my-api.yaml
	kubectl apply -f mqtt-consumer.yaml

clean:
	@echo "clean dist."
	kubectl delete -f my-api.yaml
	kubectl delete -f mqtt-consumer.yaml

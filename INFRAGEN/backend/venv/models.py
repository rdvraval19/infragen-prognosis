# This defines our infrastructure structure

def create_empty_infrastructure():
    """Creates empty infrastructure template"""
    return {
        "resources": [],
        "connections": []
    }

def create_vpc(vpc_id, name, cidr="10.0.0.0/16"):
    """Creates a VPC resource"""
    return {
        "id": vpc_id,
        "type": "vpc",
        "name": name,
        "cidr": cidr,
        "position": {"x": 100, "y": 100},
        # NEW: Auto-fix properties
        "flow_logs_enabled": False
    }
    """Creates a VPC resource"""
    return {
        "id": vpc_id,
        "type": "vpc",
        "name": name,
        "cidr": cidr,
        "position": {"x": 100, "y": 100}
    }

def create_subnet(subnet_id, name, vpc_id, cidr, subnet_type="public"):
    """Creates a subnet resource"""
    return {
        "id": subnet_id,
        "type": "subnet",
        "name": name,
        "vpc_id": vpc_id,
        "cidr": cidr,
        "subnet_type": subnet_type,
        "position": {"x": 200, "y": 150}
    }

def create_ec2(ec2_id, name, subnet_id, instance_type="t2.micro"):
    """Creates an EC2 instance"""
    return {
        "id": ec2_id,
        "type": "ec2",
        "name": name,
        "subnet_id": subnet_id,
        "instance_type": instance_type,
        "position": {"x": 300, "y": 200},
        # NEW: Auto-fix properties
        "ebs_encrypted": False,
        "restricted_sg": False,
        "ingress_rules": []
    }

def create_rds(rds_id, name, subnet_id, engine="postgres", encrypted=False):
    """Creates an RDS database"""
    return {
        "id": rds_id,
        "type": "rds",
        "name": name,
        "subnet_id": subnet_id,
        "engine": engine,
        "encrypted": encrypted,
        "position": {"x": 400, "y": 250},
        # NEW: Auto-fix properties
        "storage_encrypted": encrypted,
        "backup_retention_period": 0,
        "backup_window": None
    }
    """Creates an RDS database"""
    return {
        "id": rds_id,
        "type": "rds",
        "name": name,
        "subnet_id": subnet_id,
        "engine": engine,
        "encrypted": encrypted,
        "position": {"x": 400, "y": 250}
    }

def create_load_balancer(lb_id, name, subnet_ids):
    """Creates a load balancer"""
    return {
        "id": lb_id,
        "type": "load_balancer",
        "name": name,
        "subnet_ids": subnet_ids,
        "position": {"x": 150, "y": 50}
    }

def add_connection(from_id, to_id):
    """Creates a connection between resources"""
    return {
        "from": from_id,
        "to": to_id
    }
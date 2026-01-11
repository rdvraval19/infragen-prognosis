from models import *

def parse_text(description):
    """
    Parse plain English description into infrastructure JSON
    """
    infrastructure = create_empty_infrastructure()
    text_lower = description.lower()
    
    # Counter for unique IDs
    vpc_count = 0
    subnet_count = 0
    ec2_count = 0
    rds_count = 0
    lb_count = 0
    
    # Check for VPC
    if "vpc" in text_lower:
        vpc_count += 1
        vpc = create_vpc(f"vpc-{vpc_count}", "main-vpc")
        infrastructure["resources"].append(vpc)
    
    # Check for Subnet(s)
    if "subnet" in text_lower:
        # Check if multiple subnets mentioned
        if "two subnet" in text_lower or "2 subnet" in text_lower:
            num_subnets = 2
        else:
            num_subnets = 1
        
        for i in range(num_subnets):
            subnet_count += 1
            subnet_type = "public" if ("public" in text_lower or i == 0) else "private"
            subnet = create_subnet(
                f"subnet-{subnet_count}",
                f"{subnet_type}-subnet-{subnet_count}",
                f"vpc-{vpc_count}",
                f"10.0.{i}.0/24",
                subnet_type
            )
            infrastructure["resources"].append(subnet)
            
            # Connect subnet to VPC
            if vpc_count > 0:
                infrastructure["connections"].append(
                    add_connection(f"vpc-{vpc_count}", f"subnet-{subnet_count}")
                )
    
    # Check for EC2
    if "ec2" in text_lower or "instance" in text_lower:
        ec2_count += 1
        # Determine which subnet - use the first subnet created
        target_subnet = f"subnet-{subnet_count}" if subnet_count > 0 else "subnet-1"
        
        # If no subnets created yet, create one automatically
        if subnet_count == 0:
            subnet_count += 1
            subnet = create_subnet(
                f"subnet-{subnet_count}",
                f"public-subnet-{subnet_count}",
                f"vpc-{vpc_count}",
                f"10.0.0.0/24",
                "public"
            )
            infrastructure["resources"].append(subnet)
            
            if vpc_count > 0:
                infrastructure["connections"].append(
                    add_connection(f"vpc-{vpc_count}", f"subnet-{subnet_count}")
                )
            
            target_subnet = f"subnet-{subnet_count}"
        
        ec2 = create_ec2(f"ec2-{ec2_count}", "web-server", target_subnet)
        
        # NEW: Check if EC2 should be in public or private subnet
        # Determine subnet_type for security checking
        target_subnet_obj = next((r for r in infrastructure["resources"] 
                                 if r["id"] == target_subnet), None)
        if target_subnet_obj:
            ec2["subnet_type"] = target_subnet_obj.get("subnet_type", "public")
        
        infrastructure["resources"].append(ec2)
        
        # Connect EC2 to subnet
        infrastructure["connections"].append(
            add_connection(target_subnet, f"ec2-{ec2_count}")
        )

    
    
    # Check for RDS/Database
    if "rds" in text_lower or "database" in text_lower:
        rds_count += 1
        # Check if encryption mentioned
        encrypted = "encrypt" in text_lower
        
        # Use private subnet if available, else subnet-1
        target_subnet = f"subnet-2" if subnet_count >= 2 else f"subnet-1"
        
        rds = create_rds(f"rds-{rds_count}", "main-db", target_subnet, encrypted=encrypted)
        infrastructure["resources"].append(rds)
        
        # Connect RDS to subnet
        infrastructure["connections"].append(
            add_connection(target_subnet, f"rds-{rds_count}")
        )
    
    # Check for Load Balancer
    if "load balancer" in text_lower or "lb" in text_lower or "alb" in text_lower:
        lb_count += 1
        subnet_ids = [f"subnet-{i+1}" for i in range(subnet_count)]
        
        lb = create_load_balancer(f"lb-{lb_count}", "app-lb", subnet_ids)
        infrastructure["resources"].append(lb)
        
        # Connect LB to subnets
        for subnet_id in subnet_ids:
            infrastructure["connections"].append(
                add_connection(f"lb-{lb_count}", subnet_id)
            )
    
    return infrastructure


# Test function
if __name__ == "__main__":
    # Test the parser
    test_descriptions = [
        "Create a VPC with EC2 instance",
        "Build VPC with two subnets and EC2 in public subnet",
        "Create VPC with public EC2 and private RDS database"
    ]
    
    for desc in test_descriptions:
        print(f"\n📝 Input: {desc}")
        result = parse_text(desc)
        print(f"✅ Resources: {len(result['resources'])}")
        for resource in result['resources']:
            print(f"   - {resource['type']}: {resource['name']}")